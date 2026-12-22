import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { media } from '../data/media'

const TRAIL_COUNT = 5

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uPull;
  uniform float uDragIntensity;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec2 d = uv - uPointer;
    float dist = length(d);
    float mask = exp(-dist * 3.0);

    float dragWave = sin(dist * 14.0 - uTime * 4.5) * mask * (uDragIntensity * 0.14);

    vec3 pos = position;
    pos.xy += uPull * mask * 0.32;
    pos.z += dragWave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uPlaneAspect;
  uniform float uTexAspect;
  uniform vec2 uFocus;
  uniform vec2 uPointer;
  uniform vec2 uPull;
  uniform float uDragIntensity;
  uniform vec4 uTrail[${TRAIL_COUNT}];

  varying vec2 vUv;

  float silkField(vec2 p) {
    float h = 0.0;

    vec2 ptrDelta = p - uPointer;
    ptrDelta.x *= uPlaneAspect;
    float ptrDist = length(ptrDelta);
    float dragPinch = exp(-ptrDist * 3.8) * uDragIntensity;
    float align = dot(ptrDelta, normalize(uPull + vec2(0.0001, 0.0001)));
    h += sin(align * 22.0 + ptrDist * 10.0) * dragPinch * 0.055;

    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      vec4 node = uTrail[i];
      if (node.w > 0.001) {
        vec2 delta = p - node.xy;
        delta.x *= uPlaneAspect;
        float dist = length(delta);
        float envelope = exp(-dist * 3.8) * exp(-node.z * 1.6) * node.w;
        h += sin(dist * 17.0 - node.z * 7.5) * envelope * 0.068;
      }
    }
    return h;
  }

  vec2 getCoverUv(vec2 uv, vec2 offset) {
    vec2 outUv = uv + offset;
    float ratio = uPlaneAspect / max(uTexAspect, 0.01);
    if (ratio > 1.0) {
      outUv.y = (outUv.y - 0.5) / ratio + uFocus.y;
      outUv.x = outUv.x - (0.5 - uFocus.x);
    } else {
      outUv.x = (outUv.x - 0.5) * ratio + uFocus.x;
    }
    return clamp(outUv, vec2(0.002), vec2(0.998));
  }

  void main() {
    float h = silkField(vUv);
    float eps = 0.008;
    float hx = silkField(vUv + vec2(eps, 0.0));
    float hy = silkField(vUv + vec2(0.0, eps));

    vec2 grad = vec2(h - hx, h - hy);

    vec2 ptrDelta = vUv - uPointer;
    ptrDelta.x *= uPlaneAspect;
    float ptrDist = length(ptrDelta);
    float pullMask = exp(-ptrDist * 3.2);
    vec2 clothPull = -uPull * pullMask * 0.65;

    vec3 normal = normalize(vec3(grad.x * 26.0, grad.y * 26.0, 1.0));
    vec3 lightDir = normalize(vec3(0.45, 0.65, 0.85));
    vec3 halfDir = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(normal, halfDir), 0.0001), 14.0);
    float foldShade = clamp(dot(normal, lightDir) * 0.5 + 0.5, 0.0001, 1.0);
    float rippleEnergy = clamp(length(grad) * 18.0 + pullMask * length(uPull) * 4.5, 0.0, 1.0);

    vec3 color = vec3(0.043, 0.039, 0.047);
    float outAlpha = 0.0;

    if (uHasTexture > 0.5) {
      vec2 sampleUv = getCoverUv(vUv, clothPull + grad * 0.95);
      color = texture2D(uTexture, sampleUv).rgb;
      outAlpha = 1.0;
    }

    if (rippleEnergy > 0.002 && outAlpha > 0.5) {
      color *= mix(1.0, 0.72 + foldShade * 0.52, rippleEnergy * 0.75);
      vec3 silkAmbientFold = vec3(0.18, 0.155, 0.13) * pow(foldShade, 2.2) * rippleEnergy;
      vec3 silkHighlight = vec3(0.94, 0.85, 0.68) * spec * rippleEnergy * 0.58;
      color += silkAmbientFold + silkHighlight;
    }

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), outAlpha);
  }
`

function SilkOverlayPlane({ texture, texAspect, interactionRef, active }) {
  const { viewport, invalidate } = useThree()
  const matRef = useRef(null)
  const pointerSmooth = useRef(new THREE.Vector2(0.5, 0.5))
  const pointerTargetVec = useRef(new THREE.Vector2(0.5, 0.5))
  const pullSmooth = useRef(new THREE.Vector2(0, 0))
  const pullTargetVec = useRef(new THREE.Vector2(0, 0))
  const lastSamplePos = useRef(new THREE.Vector2(0.5, 0.5))
  const trailHead = useRef(0)
  const clockRef = useRef(0)

  const trailArray = useMemo(
    () => Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector4(0.5, 0.5, 10, 0)),
    []
  )

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTexture: { value: texture },
      uHasTexture: { value: texture ? 1 : 0 },
      uPlaneAspect: { value: viewport.width / Math.max(viewport.height, 0.01) },
      uTexAspect: { value: texAspect || 16 / 9 },
      uFocus: { value: new THREE.Vector2(0.5, 0.5) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPull: { value: new THREE.Vector2(0, 0) },
      uDragIntensity: { value: 0 },
      uTrail: { value: trailArray },
    }),
    []
  )

  useEffect(() => {
    uniforms.uTexture.value = texture
    uniforms.uHasTexture.value = texture ? 1 : 0
    uniforms.uTexAspect.value = texAspect || 16 / 9
    invalidate()
  }, [texture, texAspect, uniforms, invalidate])

  useEffect(() => {
    const aspect = viewport.width / Math.max(viewport.height, 0.01)
    uniforms.uPlaneAspect.value = aspect
    uniforms.uFocus.value.set(aspect < 1.0 ? 0.46 : 0.39, 0.5)
    invalidate()
  }, [viewport.width, viewport.height, uniforms, invalidate])

  // Expose invalidate hook so Hero wakes WebGL on pointer move, drag, ready, or view entry
  useEffect(() => {
    interactionRef.current.wakeWebGL = () => {
      if (active) invalidate()
    }
    if (active && texture) invalidate()
    return () => {
      interactionRef.current.wakeWebGL = null
    }
  }, [active, texture, interactionRef, invalidate])

  useFrame((_, delta) => {
    if (!matRef.current || !active) return
    const dt = Math.min(delta, 0.05)
    clockRef.current += dt
    const input = interactionRef.current

    pointerTargetVec.current.set(input.target.x, input.target.y)
    pullTargetVec.current.set(input.pull.x, input.pull.y)

    pointerSmooth.current.lerp(pointerTargetVec.current, Math.min(1, dt * 16))
    pullSmooth.current.lerp(pullTargetVec.current, Math.min(1, dt * 12))

    const decayRate = input.dragging ? 1.8 : 4.5
    const damp = Math.exp(-decayRate * dt)
    input.pull.x *= damp
    input.pull.y *= damp

    const targetDrag = input.dragging ? 1.0 : input.moving ? 0.38 : 0.0
    uniforms.uDragIntensity.value = THREE.MathUtils.lerp(
      uniforms.uDragIntensity.value,
      targetDrag,
      Math.min(1, dt * 10)
    )
    input.moving = false

    const movedDist = pointerSmooth.current.distanceTo(lastSamplePos.current)
    if (input.spawnBurst || movedDist > (input.dragging ? 0.012 : 0.024)) {
      const idx = trailHead.current % TRAIL_COUNT
      trailArray[idx].set(
        pointerSmooth.current.x,
        pointerSmooth.current.y,
        0.0,
        input.dragging || input.spawnBurst ? 1.0 : 0.42
      )
      trailHead.current += 1
      lastSamplePos.current.copy(pointerSmooth.current)
      input.spawnBurst = false
    }

    let hasActiveTrail = false
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailArray[i].z += dt
      if (trailArray[i].w > 0.001 && trailArray[i].z < 2.2) {
        hasActiveTrail = true
      }
    }

    uniforms.uTime.value = clockRef.current
    uniforms.uPointer.value.copy(pointerSmooth.current)
    uniforms.uPull.value.copy(pullSmooth.current)

    const stillMoving =
      input.dragging ||
      hasActiveTrail ||
      pullSmooth.current.lengthSq() > 0.00001 ||
      uniforms.uDragIntensity.value > 0.01

    if (stillMoving) invalidate()
  })

  return (
    <mesh scale={[viewport.width * 1.06, viewport.height * 1.06, 1]}>
      <planeGeometry args={[1, 1, 48, 32]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        toneMapped={false}
      />
    </mesh>
  )
}

/**
 * Demand-rendered WebGL silk cloth distortion & specular sheen layer:
 * renders only while actively dragged/rippling and stays at 0% GPU load during page scroll.
 */
export default function HeroSilk({ active = true, isMobile = false, interactionRef, onReady }) {
  const [textureState, setTextureState] = useState({ texture: null, aspect: isMobile ? 0.68 : 16 / 9 })
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  const posterUrl = isMobile && media.heroPosterMobile ? media.heroPosterMobile : media.heroPoster

  useEffect(() => {
    if (!posterUrl) {
      onReadyRef.current?.()
      return
    }

    let disposed = false
    let loadedTex = null
    const loader = new THREE.TextureLoader()
    loader.load(
      posterUrl,
      (tex) => {
        if (disposed) {
          tex.dispose()
          return
        }
        tex.colorSpace = THREE.NoColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.magFilter = THREE.LinearFilter
        tex.wrapS = THREE.ClampToEdgeWrapping
        tex.wrapT = THREE.ClampToEdgeWrapping
        loadedTex = tex
        const img = tex.image
        const aspect = img && img.height ? img.width / img.height : isMobile ? 0.68 : 16 / 9
        setTextureState({ texture: tex, aspect })
        onReadyRef.current?.()
      },
      undefined,
      () => {
        if (!disposed) onReadyRef.current?.()
      }
    )

    return () => {
      disposed = true
      loadedTex?.dispose()
    }
  }, [posterUrl, isMobile])

  return (
    <Canvas
      frameloop="demand"
      dpr={1}
      camera={{ position: [0, 0, 4.2], fov: 38 }}
      gl={{
        antialias: false,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      }}
      style={{ pointerEvents: 'none' }}
    >
      <SilkOverlayPlane
        texture={textureState.texture}
        texAspect={textureState.aspect}
        interactionRef={interactionRef}
        active={active}
      />
    </Canvas>
  )
}
