export interface IStreet {
  street: string;
  city?: string;
}
export interface IStreetSelection extends IStreet {
  full?: string;
}
export interface IStreetExport {
  query: IStreet;
  removed: IStreet[];
  highlighted?: IStreet[];
}
