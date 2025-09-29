import { Schema ,Types,model,models} from "mongoose";

export enum AllowCommentEnum{
    allow="allow",
    deny="deny",
}

export enum AvailabilityEnum{
    public="public",
    private="private",
    friends="friends"
}

export interface IPost {
    content: string,
    attachments?: string[],
    assetFolderId?: string,
    createdBy: Schema.Types.ObjectId,
    tags?:Schema.Types.ObjectId[],
    likes?:Schema.Types.ObjectId[],
    allowComment?:AllowCommentEnum,
    availability?:AvailabilityEnum,
      deletedAt?:Date,
      restoredAT?:Date,
      deletedBy?:Types.ObjectId,
      restoredBy?:Types.ObjectId,
}


export const postSchema=new Schema<IPost>({
    content:{type:String,minLength:5,maxlength:20000,required:function(){return this.attachments?.length===0}},
    attachments:[{type:String}],
    assetFolderId:{type:String},
    createdBy:{type:Schema.Types.ObjectId,ref:"User",required:true},
    tags:[{type:Schema.Types.ObjectId,ref:"User"}],
    likes:[{type:Schema.Types.ObjectId,ref:"User"}],
    allowComment:{type:String,enum:AllowCommentEnum,default:AllowCommentEnum.allow},
    availability:{type:String,enum:AvailabilityEnum,default:AvailabilityEnum.public},
    deletedAt:{type:Date},
    restoredAT:{type:Date},
    deletedBy:{type:Schema.Types.ObjectId,ref:"User"},
    restoredBy:{type:Schema.Types.ObjectId,ref:"User"},
},{timestamps:true,strictQuery:true})

postSchema.pre(["find","findOne"], function(next) {
    const query = this.getQuery();
    const {paranoid,...rest}=query
    if(paranoid===false){
        this.setQuery({...rest,deletedAt:{$exists:true}})
    }else{
        this.setQuery({...rest,deletedAt:{$exists:false}})
    }
    next();
})

const postModel=model<IPost>("Post",postSchema)||models.Post

export default postModel