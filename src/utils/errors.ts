export class AppError extends Error {
    public readonly statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        Error.captureStackTrace(this, this.constructor);

        // Set the prototype explicitly (important for TypeScript's 'instanceof' checks)
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
export class DatabaseException extends AppError {
    constructor(message: string = "Database operation failed") {
        super(message, 500); // Internal Server Error
        this.name = "DatabaseException";
    }
}

export class ResponseException extends AppError {
    constructor(message: string, statusCode: number) {
        super(message, statusCode);
        this.name = "ResponseException";
    }
}