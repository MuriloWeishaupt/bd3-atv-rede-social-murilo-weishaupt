const express = require('express');
const ejs = require('ejs');
const http = require('http');
const path = require('path');
const SocketIo = require('socket.io');
const {socket} = require('dgram');
const mongoose = require('mongoose');
const  {error} = require('console');

const app = express();

const server = http.createServer(app);

const io = SocketIo(server);

app.use(express.static(path.join(__dirname, 'public')));

app.set('views', path.join(__dirname, 'public'));

app.engine('html', ejs.renderFile);

app.use('/', (req, res) => {
    res.render('index.html');
});

function connectDB() {
    let dbUrl = 'mongodb+srv://mweishaupt13:mypass13@modafocacluster.6sxzroj.mongodb.net/'

    mongoose.connect(dbUrl);
    mongoose.connection.on('error', console.error.bind(console, 'connection error: '));
    mongoose.connection.once('open', function callback(){console.log('Funfou')});
}

let posts = []

connectDB();

let Post = mongoose.model('Post', {
    post_title: String,
    data_hora: String,
    post_message: String
});

Post.find({})
    .then(docs => {
        console.log("DOCS: " + docs)
        posts = docs;
        console.log("POSTS: " + posts)

    }).catch(error => {
        console.log('Deu Ruim:' + error)
    })

    io.on('connection', socket => {
        console.log("ID do usuário conectado: " + socket.id);
        socket.emit('previousPost', posts);
        socket.on('sendMessage', data=> {

            let post = new Post(data);

            post.save()
                .then(
                    socket.broadcast.emit('receivedPost', data)
                ).catch(error => {
                    console.log('Deu ruim, pae' + error)
                })
        })
    })

server.listen(3000, () => {
    console.log('Ta rodando em http://localhost:3000');
})