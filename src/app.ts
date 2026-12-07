import express, {Application} from "express" ; 
import carRoutes from "../src/routes/cars";
import { carSchemaZSchema } from "./models/cars";
import { validate } from "./middleware/validate.middleware";
import { swaggerSpec } from "./config/swagger";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import authRoutes from './routes/auth';

//had to change this for the exports and everything elese. 
export const app: Application = express(); 

app.use(express.json());
app.use(cors({origin:'http://localhost:4200',credentials:true}
));

//these are the auth routes 
app.use('/api/v1/auth',authRoutes);
//these are the auth routes. 
app.use('/api/v1/cars',validate(carSchemaZSchema), carRoutes);
//cookie parser 
app.use(cookieParser());
//importing swagger 
app.use('/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

app.use((_req, _res, next) => setTimeout(next, 2000)); // Simulate a delay of 1 second

function cookieParser(): any {
  throw new Error("Function not implemented.");
}

