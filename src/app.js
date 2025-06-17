const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const passport = require('passport');
const flash = require('connect-flash');
const session = require('express-session');
const Redis = require('ioredis');
const { RedisStore } = require('connect-redis');
const passportConfig = require('./config/passaportConfig');
const cookieParser = require("cookie-parser");
const multer = require('multer');
const path = require('path');


const app = express();

app.use('/assets', express.static(path.join(process.cwd(), 'assets')));

app.use(cookieParser());
// 🚀 Mostra a URL do frontend para depuração
console.log("🌐 FRONTEND_URL:", process.env.FRONTEND_URL);

// Configuração da sessão
let sessionStore;
if (process.env.NODE_ENV === 'production') {
  const redisClient = new Redis(process.env.REDIS_URL);

  redisClient.on("connect", () => console.log("✅ Redis conectado"));
  redisClient.on("error", (err) => console.error("❌ Redis ERRO:", err));

  sessionStore = new RedisStore({
    client: redisClient,
    prefix: "sess:", // opcional
  });

  console.log('🔴 Usando Redis para sessão');
} else {
  const MemoryStore = require('memorystore')(session);
  sessionStore = new MemoryStore({ checkPeriod: 86400000 });
  console.log('🟢 Usando MemoryStore para sessão');
}

app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'secretpassword',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'None',
    },
  })
);

console.log("🟢app.use")

const allowedOrigins = [
    
  process.env.FRONTEND_URL, 
  
].filter(Boolean); 

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("🚫 Bloqueado pelo CORS:", origin);
      callback(new Error("CORS not allowed"));
    }
  },
  credentials: true
}));
console.log("allowedOrigins")
// Middleware para lidar com requisições OPTIONS

console.log("allowedOrigins")
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passportConfig(passport);

// Usar as rotas
const routes = require('./routes/routes');
app.use('/api', routes);

module.exports = app;
