/* eslint-disable @typescript-eslint/no-require-imports -- Register TypeScript before loading the CLI. */
require('./register-ts.cjs');
require('dotenv').config({quiet:true});
require('./sync-data.ts').syncData({profile:!process.argv.includes('--theme'),theme:!process.argv.includes('--profile')}).catch(error=>{console.error(error.message);process.exitCode=1;});
