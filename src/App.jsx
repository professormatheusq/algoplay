import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import BinaryTree from './pages/BinaryTree';
import LinkedList from './pages/LinkedList';
import Stack from './pages/Stack';
import Queue from './pages/Queue';
import Pointers from './pages/Pointers';
import Sorting from './pages/Sorting';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ponteiros" element={<Pointers />} />
          <Route path="/ordenacao" element={<Sorting />} />
          <Route path="/arvore-binaria" element={<BinaryTree />} />
          <Route path="/lista-encadeada" element={<LinkedList />} />
          <Route path="/pilha" element={<Stack />} />
          <Route path="/fila" element={<Queue />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
