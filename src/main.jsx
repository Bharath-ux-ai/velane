import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import {ShopProvider} from './context/Shop'
import App from './App'
import './styles/index.css'
createRoot(document.getElementById('root')).render(<BrowserRouter><ShopProvider><App/></ShopProvider></BrowserRouter>)
