const mongoose  =require('mongoose');
const plm = require('passport-local-mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/pinterest');
const userSchema = mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  profileImage: {
    type: String,
  },
  contact:{
    type: String,
  
  },
  password: {
    type: String,
    
  },
  boards:{
    type: Array,
    default: []
  },
  posts:[
    {
      type:mongoose.Schema.Types.ObjectId,
      ref: 'post',
    }
  ]
})

userSchema.plugin(plm);


module.exports = mongoose.model('user', userSchema);