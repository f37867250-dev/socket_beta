const express = require('express');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = createServer(app);
const io = new Server(server);

const root = path.dirname(require.main.filename);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(root, 'public','index.html'));
});
let room={};
io.on('connection', (socket) => {
  console.log('a user connected:', socket.id);
    socket.on('create_room',({create_room_name,create_room_password})=>{
     
      if(room[create_room_name])
      {
        console.log('room already exits');
        return;
      }
      else{
        socket.join(create_room_name);
        console.log(`Socket id ${socket.id} has created & joined the room ${create_room_name} `)
        room[create_room_name] = create_room_password;

      }

    })


    socket.on('join_room',({join_room_name,join_room_password})=>{
      console.log(join_room_name,join_room_password)
      if(room[join_room_name])
      {
        if(room[join_room_name]===join_room_password)
        {
               socket.join(join_room_name);
                console.log(`Socket id ${socket.id} has created & joined the room ${join_room_name} `)
        }
        else
        {
          console.log('Wrong password !')
        }
   
      }else
      {
        console.log('room not exits');
      }
    
 

     
        })


     socket.on('message_to_room',({room_input,messages_input})=>
      {
           io.to(room_input).emit("roomMessage",messages_input);
      })

    socket.on('leave',(room)=>{
        socket.leave(room);
        console.log('room left')
    })
  
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});