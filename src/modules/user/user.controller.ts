import { Router } from "express";
import  US from "./user.service";
import { Validtion } from "../../middlewares/validation";
import * as UV from "../../validation/user.validation";
import { authentication } from "../../middlewares/Authentication";
import { TokenType } from "../../utils/genrateToken";
import { fileValidation, multerCloud, storageEnum } from "../../middlewares/Multer";
import { authorization } from "../../middlewares/Role Authorization";
import { RoleType } from "../../DB/model/user.model";

const userRouter = Router();


userRouter.post("/signUp",Validtion(UV.signUpSchema),US.SignUp) 
userRouter.post("/confirmEmail",Validtion(UV.confirmEmailSchema),US.confirmEmail) 
userRouter.post("/signIn",Validtion(UV.signInSchema),US.SignIn) 
userRouter.get("/getProfile",authentication(),US.getProfile) 
userRouter.post("/logout",authentication(),Validtion(UV.logoutSchema),US.logout) 
userRouter.get("/refreshToken",authentication(TokenType.refreshToken),US.refrestToken) 
userRouter.patch("/forgetPassword",Validtion(UV.forgetPasswordSchema),US.forgetPassword) 
userRouter.patch("/resetPassword",Validtion(UV.resetPasswordSchema),US.resetPassword)
userRouter.post("loginWithGoogle",Validtion(UV.loginWithGoogleSchema),US.loginWithGoogle)
userRouter.post("/upload",authentication(), multerCloud({ fileTypes: fileValidation.image,storageType:storageEnum.disk}).array("files"),US.uploadImage)

userRouter.delete("/freeze{/:userId}",authentication(TokenType.accessToken),authorization([RoleType.admin]),Validtion(UV.freezeAccountSchema),US.freezeAccount)
userRouter.patch("/unfreeze/:userId",authentication(TokenType.accessToken),authorization([RoleType.admin]),US.unfreezeAccount)

userRouter.patch("/update-profile", authentication(), Validtion(UV.updateProfileSchema), US.updateProfile);
userRouter.patch("/change-password", authentication(), Validtion(UV.changePasswordSchema), US.changePassword);

userRouter.post("/2fa/enable", authentication(), Validtion(UV.enable2FASchema), US.enable2FA)
userRouter.post("/2fa/verify", authentication(), Validtion(UV.verify2FASchema), US.verify2FA)
userRouter.post("/2fa/disable", authentication(), Validtion(UV.disable2FASchema), US.disable2FA)









export default userRouter;