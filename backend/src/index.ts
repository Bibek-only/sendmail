import "dotenv/config"
import app from "./app.js"
import { validEnv } from "./validator/envValidator.js"
try {
    app.listen(validEnv.PORT,()=>{
        console.log(`http://localhost:${validEnv.PORT}/health`)
    })
} catch (error:any) {
    console.error("error in running application",error)   
}