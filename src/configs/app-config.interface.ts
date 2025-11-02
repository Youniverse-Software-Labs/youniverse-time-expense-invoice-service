export interface IAppConfig {
    env: 'production' | 'development' | 'test';
    isExposeSwagger: boolean;
    logLevel: string;
    http: { port: number };
    database: {
        host: string;
        port: number;
        username: string;
        password: string;
        database: string;
        logging: boolean;
    };
    aws: {
        cloudFront: {
            url: string;
        };
        s3: {
            bucketName: string;
        };
    };
    azure: {
        identityIssuerUri: string;
        isAuthorize: boolean;
    };
}
