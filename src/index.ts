import express from 'express';

const port = 3000;
const app = express()
 app.get('/', (req,res)=>{
    res.send('App working')
 })

 app.listen(port,()=>{console.log(`work on ${port}`)})

