// import { createClient } from "redis";

// class RedisClient {

//     private static instance: RedisClient;

//     private client = createClient({
//         url: process.env.REDIS_URL!
//     });

   

// private constructor() {

//     this.client.on("error", (err) => {
//         console.error("❌ Redis Error:", err);
//     });

//     this.client.on("connect", () => {
//         console.log("✅ Redis connecting...");
//     });

//     this.client.on("ready", () => {
//         console.log("✅ Redis ready");
//     });

//     this.client.on("reconnecting", () => {
//         console.log("🔄 Redis reconnecting...");
//     });
// }

//     private async connect() {
//     try {

//         if (!this.client.isOpen) {

//             await this.client.connect();

//             console.log("✅ Redis connected");
//         }

//     } catch(error) {

//         console.error("❌ REDIS CONNECTION ERROR", error);
//     }
// }

//     public static async getInstance() {

//         if (!RedisClient.instance) {

//             RedisClient.instance =
//                 new RedisClient();

//             await RedisClient.instance.connect();
//         }

//         return RedisClient.instance;
//     }

//     public getClient() {
//         return this.client;
//     }
// }

// export async function getRedisClient() {

//     const instance =
//         await RedisClient.getInstance();

//     return instance.getClient();
// }

