import { NextFunction, Request, Response } from "express"
import postModel, { AvailabilityEnum, IPost } from "../../DB/model/post.model"
import { userModel } from "../../DB/model/user.model"
import { PostRepository } from "../../DB/repositories/post.repository"
import { UserRepository } from "../../DB/repositories/user.repository"
import { AppError } from "../../utils/classError"
import { v4 as uuidv4 } from 'uuid';
import { deleteFiles, uploadFiles } from "../../utils/s3.config"
import { ActionEnum, LikePostType, LikePostTypeQuery } from "../../validation/post.validation"
import { UpdateQuery } from "mongoose"



class PostService{
    private _userModel=new UserRepository(userModel)
    private _postModel=new PostRepository(postModel)
    constructor(){}

createPost=async(req:Request,res:Response,next:NextFunction)=>{
        if(
            req?.body?.tags?.length &&((await this._userModel.find({ _id: { $in: req?.body?.tags } })).length!==req?.body?.tags?.length)
        ){
            return next(new AppError("tags are not valid",400))
        }
        const assetFolderId=uuidv4()
        let attachments:string[]=[]
        if(req.files?.length){
           attachments = await uploadFiles({
                files:req?.files as unknown as Express.Multer.File[],
                path:`users/${req?.user?._id}/posts/${assetFolderId}`,
            })
        }
        const post =await this._postModel.create({
            ...req.body,
            attachments,
            assetFolderId,
            createdBy:req.user?._id
        })

        if(!post){
            await deleteFiles({urls:attachments||[]})
            throw new AppError("failed to create post",500)
        }
        res.status(201).json({message:"created scucces",post})
}

likePost=async(req:Request,res:Response,next:NextFunction)=>{
    const {postId}:LikePostType=req.params as LikePostType
    const {action}:LikePostTypeQuery=req.query as LikePostTypeQuery
    let updateQuery:UpdateQuery<IPost>= {$addToSet:{likes:req.user?._id}}
    if(action===ActionEnum.unlike){
    updateQuery ={$pull:{likes:req.user?._id}}
    }
    const post =await this._postModel.findOneAndUpdate({_id:postId,$or:[
        {availability:AvailabilityEnum.public},
        {availability:AvailabilityEnum.private,createdBy:req.user?._id},
        {availability:AvailabilityEnum.friends,createdBy:{$in:[...req.user?.friends|| [],req.user?._id]}},

    ]},updateQuery)
    if(!post){
        throw new AppError("failed to do like ",500)
    }
    res.status(201).json({message:"liked ",post})
}

updatePost=async(req:Request,res:Response,next:NextFunction)=>{
    const {postId}:LikePostType=req.params as LikePostType
 

    const post =await this._postModel.findOne({
        _id:postId,
        createdBy:req.user?._id,
        // paranoid:true
    })
    if(!post){
        throw new AppError("failed to update or unAuthorized ",500)
    }
    if(req.body.content){
        post.content=req.body.content
    }
    if(req.body.availability){
        post.availability=req.body.availability
    }
    if(req.body.allowComment){
        post.allowComment=req.body.allowComment
    }
    if(req.files?.length){
        await deleteFiles({urls:post.attachments||[]})
        post.attachments = await uploadFiles({
             files:req?.files as unknown as Express.Multer.File[],
             path:`users/${req?.user?._id}/posts/${post.assetFolderId}`,
         })
     }
     if(req?.body?.tage?.length){
        if(
            req?.body?.tags?.length &&((await this._userModel.find({ _id: { $in: req?.body?.tags } })).length!==req?.body?.tags?.length)
        ){
            return next(new AppError("tags are not valid",400))
        }
     }
     await post.save()
    res.status(201).json({message:"updated ",post})
}

}

export default new PostService()