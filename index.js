const express=require('express');
const app=express();
const path=require('path')
const socket=require('socket.io')
const http=require('http')
const {Chess}=require("chess.js")
const port=3000;
app.use(express.json());
app.use(express.urlencoded({extended:true}));

//connecting with server with socket io
//connect express app with http
const server=http.createServer(app);
//connect your server(which u connected to http) with socket
const io=socket(server);



//initiate chess
const chess=new Chess();

let players={}
let currentPlayer='W';


app.set("view engine","ejs");
app.use(express.static(path.join(__dirname,"public")));



app.get('/',(req,res)=>{
    res.render('index',{title:"welcome to Chess.Game"});
});

io.on("connection",function(uniquesocket){
console.log("socket connected");


if(!players.white){
   players.white=uniquesocket.id;
   uniquesocket.emit("playerRole","w"); 
}
else if(!players.black){
       players.black=uniquesocket.id;
   uniquesocket.emit("playerRole","b");
    
}
else{
    uniquesocket.emit("spectatorRole")
}
uniquesocket.on("disconnect",function(){
    if(uniquesocket.id===players.white){
        delete players.white;
    }
    else if(uniquesocket.id===players.black){
        delete players.black;
    }
});

uniquesocket.on("move",(move)=>{
    try{
        if(chess.turn()=='w' && uniquesocket.id!==players.white)return;
        if(chess.turn()=='b' && uniquesocket.id!==players.black)return;
        const result=chess.move(move);
        if(result){
            currentPlayer=chess.turn();
            io.emit("move",move);
            io.emit("boardState",chess.fen());
        }
        else{
            console.log("wrong move!!: ",move);
            uniquesocket.emit("invalid move",move);
        }
    }catch(err){
        console.log("error: ",err);
        uniquesocket.emit("invalid move: ",move);

        }
    
})

// uniquesocket.on("momo",function(){
//     console.log("momo received")
//     io.emit("steam momo");
// })


// uniquesocket.on("disconnect",function(){
//     console.log("disconnected")
// })

})

server.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})