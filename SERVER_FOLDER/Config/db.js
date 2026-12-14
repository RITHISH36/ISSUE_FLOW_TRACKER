const mongoose = require("mongoose");

const connectDB=async()=>{
    try{
        const connection =await mongoose.connect(process.env.MongoDB_url)
        console.log(`The DB is connected successfully:${connection.connection.host}`);
    }
    catch(error){
        console.error("The DB is not Connected");
        console.error(error.message);
        process.exit(1);
    }

}
module.exports=connectDB;