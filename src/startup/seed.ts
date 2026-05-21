import { prisma }
from "../package/prisma/prisma.js";

import argon2 from "argon2";

export async function seedSystemUsers() {

    console.log("🌱 Seeding system users...");

    const users = [

        {
            email: "bemazavajulio000@gmail.com",
            nom: "bemazava",
            prenom: "julio",
            pseudo: "bemazava000",
            password: "Teach@72002",
            cin: "717011043305",
            telephone: "0322945990",
            statut: "ACTIF",
            role: "ADMIN"
        },

        {
            email: "rahantasoaangelica29@gmail.com",
            nom: "RAHANTASOA",
            prenom: "Angelica",
            pseudo: "angelica29",
            password: "Teach@29",
            cin: "717011043306",
            statut: "ACTIF",
            telephone: "0322945991",
            role: "PEDAGOGIQUE"
        },

        {
            email: "bemazavajulio07@gmail.com",
            nom: "Jean",
            prenom: "bemazava",
            pseudo: "bemazava07",
            cin: "717011043307",
            telephone: "0322945993",
            statut: "ACTIF",
            password: "Teach@07",
            role: "FORMATEUR"
        },

        {
            email: "bemazavajulio006@gmail.com",
            nom: "Axel",
            prenom: "Rhodes",
            pseudo: "Axel006",
            cin: "717011043308",
            telephone: "0322945994",
            statut: "ACTIF",
            password: "",
            role: "MENTOR"
        }
    ];

    for (const user of users) {

        const exists =
            await prisma.user.findUnique({
                where: {
                    email: user.email
                }
            });

        if (exists) {

            console.log(
                `⚠️ ${user.role} already exists`
            );

            continue;
        }

        const hashedPassword =
            await argon2.hash(user.password);

        await prisma.user.create({

            data: {

                email: user.email,

                nom: user.nom,

                prenom: user.prenom,

                password: hashedPassword,

                role: user.role as any,

                adresse: "Fianarantsoa 301",

                cin: user?.cin,
                telephone: user?.telephone,
                pseudo: user?.pseudo,

                emailVerifie: true,
                statut: 'ACTIF',

            }
        });

        console.log(
            `✅ ${user.role} created`
        );
    }

    console.log(
        "🌱 Seeding finished"
    );
}