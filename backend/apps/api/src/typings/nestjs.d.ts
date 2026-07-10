declare module '@nestjs/common' {
  export function Controller(prefix?: string): ClassDecorator;
  export function Get(path?: string): MethodDecorator;
  export function Post(path?: string): MethodDecorator;
  export function Put(path?: string): MethodDecorator;
  export function Patch(path?: string): MethodDecorator;
  export function Delete(path?: string): MethodDecorator;
  export function Param(property?: string): ParameterDecorator;
  export function Body(property?: string): ParameterDecorator;
  export function Query(property?: string): ParameterDecorator;
  export function Headers(property?: string): ParameterDecorator;
  export function HttpCode(status: number): MethodDecorator;
  export function Injectable(): ClassDecorator;
  export function Inject(token?: any): ParameterDecorator;
  export function Optional(): PropertyDecorator & ParameterDecorator;
  export function Module(options: { imports?: any[]; controllers?: any[]; providers?: any[]; exports?: any[] }): ClassDecorator;
  export function Global(): ClassDecorator;
  export function UseGuards(...guards: any[]): MethodDecorator & ClassDecorator;
  export function UseInterceptors(...interceptors: any[]): MethodDecorator & ClassDecorator;
  export function UsePipes(...pipes: any[]): MethodDecorator & ClassDecorator;
  export function UseFilters(...filters: any[]): MethodDecorator & ClassDecorator;
  export function SetMetadata(key: string, value: any): MethodDecorator & ClassDecorator;
  export function createParamDecorator(factory: (data: any, ctx: any) => any): () => ParameterDecorator;
  export function applyDecorators(...decorators: any[]): any;

  export interface CanActivate { canActivate(context: any): boolean | Promise<boolean>; }
  export interface ExecutionContext {
    getClass<T = any>(): Type<T>;
    getHandler(): (...args: any[]) => any;
    getArgs<T extends any[] = any[]>(): T;
    getArgByIndex<T = any>(index: number): T;
    switchToHttp(): HttpArgumentsHost;
    switchToRpc(): RpcArgumentsHost;
    switchToWs(): WsArgumentsHost;
    getType<TContext extends string = string>(): TContext;
  }
  export interface HttpArgumentsHost { getRequest<T = any>(): T; getResponse<T = any>(): T; getNext<T = any>(): T; }
  export interface RpcArgumentsHost { getData<T = any>(): T; getContext<T = any>(): T; }
  export interface WsArgumentsHost { getData<T = any>(): T; getContext<T = any>(): T; }
  export type Type<T = any> = new (...args: any[]) => T;

  export enum HttpStatus {
    CONTINUE = 100, SWITCHING_PROTOCOLS = 101, OK = 200, CREATED = 201,
    ACCEPTED = 202, NO_CONTENT = 204, MOVED_PERMANENTLY = 301, FOUND = 302,
    BAD_REQUEST = 400, UNAUTHORIZED = 401, FORBIDDEN = 403, NOT_FOUND = 404,
    CONFLICT = 409, TOO_MANY_REQUESTS = 429, INTERNAL_SERVER_ERROR = 500,
    BAD_GATEWAY = 502, SERVICE_UNAVAILABLE = 503, GATEWAY_TIMEOUT = 504,
  }
  export enum VersioningType { URI = 'URI', HEADER = 'HEADER', MEDIA_TYPE = 'MEDIA_TYPE', CUSTOM = 'CUSTOM' }

  export class HttpException extends Error {
    constructor(response: string | Record<string, any>, status: number);
    getResponse(): string | Record<string, any>;
    getStatus(): number;
  }
  export class UnauthorizedException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }
  export class NotFoundException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }
  export class ForbiddenException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }
  export class BadRequestException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }
  export class ConflictException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }
  export class InternalServerErrorException extends HttpException {
    constructor(objectOrError?: string | Record<string, any>, description?: string);
  }

  export class ValidationPipe {
    constructor(options?: { transform?: boolean; whitelist?: boolean; forbidNonWhitelisted?: boolean; });
    transform(value: any, metadata: any): any;
  }

  export class Scope { static readonly DEFAULT: string; static readonly TRANSIENT: string; static readonly REQUEST: string; }
  export const VERSION_NEUTRAL: string;
}

declare module '@nestjs/core' {
  export class NestFactory {
    static create(module: any, options?: any): Promise<any>;
    static createMicroservice(module: any, options?: any): Promise<any>;
  }
  export const APP_FILTER: string;
  export const APP_GUARD: string;
  export const APP_INTERCEPTOR: string;
  export const APP_PIPE: string;
}

declare module '@nestjs/config' {
  export class ConfigModule {
    static forRoot(options?: { isGlobal?: boolean; envFilePath?: string | string[]; ignoreEnvFile?: boolean; }): any;
  }
  export class ConfigService {
    get<T = any>(key: string, defaultValue?: T): T | undefined;
    getOrThrow<T = any>(key: string): T;
  }
}

declare module '@nestjs/swagger' {
  export class SwaggerModule {
    static createDocument(app: any, config: any): any;
    static setup(path: string, app: any, document: any, options?: any): void;
  }
  export class DocumentBuilder {
    setTitle(title: string): this;
    setDescription(description: string): this;
    setVersion(version: string): this;
    addBearerAuth(options?: any): this;
    build(): any;
  }
  export function ApiTags(...tags: string[]): ClassDecorator & MethodDecorator;
  export function ApiBearerAuth(): ClassDecorator & MethodDecorator;
  export function ApiOperation(options: { summary?: string; description?: string; }): MethodDecorator;
  export function ApiExcludeController(): ClassDecorator;
  export function ApiProperty(options?: any): PropertyDecorator;
  export function ApiPropertyOptional(options?: any): PropertyDecorator;
}

declare module '@nestjs/serve-static' {
  export class ServeStaticModule {
    static forRoot(options: { rootPath: string; serveRoot?: string; exclude?: string[]; }): any;
  }
}
