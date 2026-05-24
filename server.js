const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json({limit:'5mb'}));
app.use(express.static(path.join(__dirname)));

function seedPosts(){
  const now = new Date();
  const ago = (m) => new Date(now - m*60000).toISOString();
  return {
    posts: [
      {id:'p1',author:'Direção Escolar',turma:'Toda a escola',role:'admin',question:'Qual passeio a escola deve fazer no próximo semestre?',desc:'Estamos planejando o passeio anual! Vote e ajude a decidir.',cat:'passeios',opts:['Parque de Diversões','Zoológico','Praia','Museu'],ts:ago(120)},
      {id:'p2',author:'Prof. Ana Lima',turma:'8ºA e 8ºB',role:'admin',question:'Qual atividade cultural você prefere para o Dia do Estudante?',desc:'Vote na sua preferência para a comemoração.',cat:'eventos',opts:['Cinema','Museu','Parque de Diversões','Outros'],ts:ago(60)},
      {id:'p3',author:'Grêmio Estudantil',turma:'Toda a escola',role:'aluno',question:'Onde devemos ir na excursão de fim de ano?',desc:'Estamos coletando sugestões para a viagem mais esperada do ano!',cat:'passeios',opts:['Praia','Parque de Diversões','Zoológico','Outros'],ts:ago(30)}
    ],
    votes: {p1:{}, p2:{}, p3:{}},
    likes: {p1:[], p2:[], p3:[]},
    comments: {p1:[{author:'Maria S.',text:'Quero muito o Zoológico! 🦁',ts:ago(100)}], p2:[], p3:[{author:'Pedro A.',text:'Praia! Praia! 🏖️',ts:ago(20)}]}
  };
}

function readState(){
  try{
    if(!fs.existsSync(DATA_PATH)){
      fs.writeFileSync(DATA_PATH, JSON.stringify(seedPosts(), null, 2), 'utf8');
    }
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  }catch(err){
    console.error('Erro ao ler data.json', err);
    return seedPosts();
  }
}

function writeState(state){
  try{
    fs.writeFileSync(DATA_PATH, JSON.stringify(state, null, 2), 'utf8');
  }catch(err){
    console.error('Erro ao salvar data.json', err);
  }
}

app.get('/api/state', (req, res) => {
  const state = readState();
  res.json({data: state});
});

app.post('/api/state', (req, res) => {
  const body = req.body;
  if(!body || !body.data){
    return res.status(400).json({error:'Corpo inválido, use {data:<state>}'});
  }
  const state = body.data;
  if(!state.posts) state.posts = [];
  if(!state.votes) state.votes = {};
  if(!state.likes) state.likes = {};
  if(!state.comments) state.comments = {};
  writeState(state);
  res.json({ok:true});
});

app.listen(PORT, () => {
  console.log(`UniVoto server rodando em http://localhost:${PORT}`);
});
