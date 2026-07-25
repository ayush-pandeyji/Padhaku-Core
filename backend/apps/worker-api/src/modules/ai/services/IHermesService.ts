export interface IHermesService {
  generate(prompt: string, temperature?: number): Promise<string>;
}
