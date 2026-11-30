import { Routes } from '@angular/router';
import { CarList } from './features/cars/pages/car-list/car-list';
import { CarDetials } from './features/cars/pages/car-detials/car-detials';
import { CarForm } from './features/cars/pages/car-form/car-form';
import { Register } from './features/auth/pages/register/register';
import { Login } from './features/auth/pages/login/login';


export const routes: Routes = [
    {path:'', redirectTo: 'cars', pathMatch: 'full'},
    {path:'cars', component: CarList},
    {path:'cars/new',component:CarForm},
    {path:'cars/:id',component:CarDetials},
    {path:'cars/:id/edit',component:CarForm},
    {path:'register',component:Register},
    {path:'/login',component:Login}
    
];
