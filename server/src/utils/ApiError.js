class ApiError extends Error{
    constructor(statusCode,message="Something went wrong",errors=[],stack=""){
        super(message);
        this.statusCode = statusCode;
        this.message = message;
        this.errors = errors;
        this.success = false;
        this.data = null;

        if(stack){
            this.stack = stack;
        }else{
            Error.captureStackTrace(this, this.constructor);//Stack trace batata hai ki error kahan aur kis function call ke through aaya.
        }
    }
}

export {ApiError}