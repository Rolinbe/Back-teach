

export interface RegisterInputDTO{
    
    
     nom: string;
     prenom: string;
     dateNaissance: Date;
     cin: string;
     adresse: string;
     email: string;
     pseudo: string;
     telephone: string;
     password: string;
    
     
     
}
export interface RegisterOutputDTO{
   id: string;
   nom: string;
   prenom: string;
   dateNaissance: string | null;
   cin: string;
   adresse:string;
   email:string;
   pseudo?:string | null;
   telephone?:string | null;
   
}