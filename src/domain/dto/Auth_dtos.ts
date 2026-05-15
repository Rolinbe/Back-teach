export interface RegisterDTO {
  email: string;
  password: string;
  firstname?: string;
  lastname?: string;
}

export interface loginDTO{
    email: string;
    password: string
}

export interface token{
    token: string
}
export interface resetpasswordDTO{
    new_password: string;
    password: string;
}

