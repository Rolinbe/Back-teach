// import type {
//     RedisGateway
// } from "../../domain/gateways/redis.gateway.js";

// import {
//     getRedisClient
// } from "./redis.client.js";

// export class RedisService
// implements RedisGateway {

//     private constructor() {}

//     public static create() {
//         return new RedisService();
//     }

//     public async get(
//         key: string
//     ) {

//         const redis =
//             await getRedisClient();

//         return redis.get(key);
//     }

//     public async set(
//         key: string,
//         value: string,
//         ttl?: number
//     ) {

//         const redis =
//             await getRedisClient();

//         if (ttl) {

//             await redis.set(
//                 key,
//                 value,
//                 {
//                     EX: ttl
//                 }
//             );

//             return;
//         }

//         await redis.set(
//             key,
//             value
//         );
//     }

//     public async del(
//         key: string
//     ) {

//         const redis =
//             await getRedisClient();

//         await redis.del(key);
//     }

//     public async incr(
//         key: string
//     ) {

//         const redis =
//             await getRedisClient();

//         return redis.incr(key);
//     }

//     public async expire(
//         key: string,
//         seconds: number
//     ) {

//         const redis =
//             await getRedisClient();

//         await redis.expire(
//             key,
//             seconds
//         );
//     }
// }
