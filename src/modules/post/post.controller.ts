import { Router } from "express";
import PS from "./post.service"
import { Validtion } from "../../middlewares/validation";
import * as PV from "../../validation/post.validation";
import { authentication } from "../../middlewares/Authentication";
import { fileValidation, multerCloud } from "../../middlewares/Multer";


const postRouter=Router()


postRouter.post("/create-post",authentication(),multerCloud({fileTypes:fileValidation.image}).array("attachments"),Validtion(PV.CreatePostSchema),PS.createPost)
postRouter.patch("/:postId/like",authentication(),Validtion(PV.LikePostSchema),PS.likePost)
postRouter.patch("/:postId",authentication(),Validtion(PV.LikePostSchema),PS.likePost)
postRouter.patch("/update/:postId",authentication(),multerCloud({fileTypes:fileValidation.image}).array("attachments"),Validtion(PV.updatePostSchema),PS.updatePost)


export default postRouter