declare module '@mediapipe/tasks-vision' {
  export class FaceLandmarker {
    static createFromOptions(resolver: any, options: any): Promise<FaceLandmarker>;
    detect(image: any): any;
  }
  export class FilesetResolver {
    static forVisionTasks(url: string): Promise<any>;
  }
}
