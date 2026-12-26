import "dotenv/config";
import {syncData} from "./sync-data";
syncData({profile:false,theme:true}).catch(error=>{console.error(error.message);process.exitCode=1;});
