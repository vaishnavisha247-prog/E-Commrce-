import { Injectable } from '@angular/core';
import { Role } from './interface/model';


export interface LoginRequest {
  email:string;
  password:string;
}

export interface RegisterRequest{

  name:string;
  email:string;
  password:string;
  phonNum:string;
  role:Role
  
} 
