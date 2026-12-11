import express from 'express';
import userRouter from './backend/router/usuariosRouter.js';
import publicacionRouter from './backend/router/publicacionesRouter.js';
import reservasRouter from './backend/router/reservasRouter.js';
import pedidosRouter from './backend/router/pedidosRouter.js';
import cors from 'cors';
const app = express();
app.use(cors());
app.use(express.json());


app.use((req, res, next) => {
    console.log(`📦 Middleware → ${req.method} ${req.url}`);
    next();
});


app.use('/api/usuarios', userRouter);
app.use('/api/publicaciones', publicacionRouter);
app.use('/api/reservas', reservasRouter);
app.use('/api/pedidos', pedidosRouter);
app.get('/', (req, res) => {
    res.send('🏠 Bienvenido! Visitá /api/usuarios para probar el router.');
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(`✅ Servidor Express corriendo en http://localhost:${PORT}`);
});