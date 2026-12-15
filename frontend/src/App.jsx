import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from "./components/Layout/Layout";
import Dashboard from './pages/Dashboard/Dashboard';
import Login from './pages/Login/Login';
import Clientes from './pages/Clientes/Clientes';
import Produtos from './pages/Produtos/Produtos';
import Configuracao from './pages/Configuracao/Configuracao';
import ClientesForm from './pages/Clientes/ClientesForm';
import ProdutosForm from './pages/Produtos/ProdutosForm';
import Suporte from './pages/Suporte/Suporte';
import Gestor from './pages/Gestor/Gestor';
import ERP from './pages/ERP/Erp';
import ChannelPortal from './pages/Channels/ChannelPortal';
import TestDevice from './pages/TestDevice';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                        <Route path="/test-device" element={<TestDevice />}/>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/clientes" element={<Clientes />} />
                        <Route path="/clientes/novo" element={<ClientesForm />} />
                        <Route path="/produtos" element={<Produtos />} />
                        <Route path="/produtos/novo" element={<ProdutosForm />} />
                        <Route path="/suporte" element={<Suporte />} />
                        <Route path="/erp" element={<ERP />} />
                        <Route path="/erp/faturas" element={<ERP />} />
                        <Route path="/erp/planos" element={<ERP />} />
                        <Route path="/erp/suporte" element={<ERP />} />
                        <Route path="/erp/conta" element={<ERP />} />
                        <Route path="/gestor" element={<Gestor />} />
                        <Route path="/gestor/pessoas" element={<Gestor />} />
                        <Route path="/gestor/sistemas" element={<Gestor />} />
                        <Route path="/gestor/financeiro" element={<Gestor />} />
                        <Route path="/gestor/administrar" element={<Gestor />} />
                        <Route path="/:channelType" element={<ChannelPortal />} />
                        <Route path="/:channelType/:section" element={<ChannelPortal />} />
                        <Route path="/configuracoes" element={<Configuracao />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App;