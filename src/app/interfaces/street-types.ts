/**
 * Represents a street with optional city information
 */
export interface IStreet {
  street: string
  city?: string
}

/**
 * Represents a street selection with full display name
 */
export interface IStreetSelection extends IStreet {
  full?: string
}

/**
 * Represents street export data including highlighted and removed streets
 */
export interface IStreetExport {
  query: IStreet
  removed: IStreet[]
  highlighted?: IStreet[]
}
