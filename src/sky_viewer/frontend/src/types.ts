export type TileStatus = 'ready' | 'processing' | 'not_tiled' | 'error';

export interface ImageMetadata {
  id: string;
  name: string;
  filename: string;
  file_size_bytes: number;
  width: number;
  height: number;
  bands: number;
  megapixels: number;
  gigapixels: number;
  tile_status: TileStatus;
  tile_progress: number;
  tile_error: string | null;
  dzi_url: string | null;
  thumbnail_url: string | null;
  tile_size: number | null;
  max_level: number | null;
}

export interface ImageListResponse {
  images: ImageMetadata[];
  data_dir: string;
  tiles_dir: string;
}

export interface TileJobResponse {
  image_id: string;
  status: TileStatus;
  progress: number;
  message: string;
  error: string | null;
}

export interface WcsCalibration {
  crpix_x: number;
  crpix_y: number;
  crval_ra: number;
  crval_dec: number;
  cd1_1: number;
  cd1_2: number;
  cd2_1: number;
  cd2_2: number;
  pixel_scale_arcsec: number;
}

export interface WavelengthBand {
  color: string;
  swatch: string;
  wavelength: string;
  meaning: string;
}

export interface MissionInfo {
  telescope: string;
  release_id: string;
  release_url: string;
  object_name: string;
  distance_ly: string;
  span_ly: string;
  summary: string;
  credit: string;
  wavelength_guide: WavelengthBand[];
}

export interface BrightStar {
  id: string;
  name: string;
  common_name: string;
  ra: number;
  dec: number;
  x: number;
  y: number;
  magnitude: number;
  spectral_type: string;
  color_hex: string;
  distance_ly: string;
  summary: string;
  learn_more: string;
}

export interface NebulaZone {
  id: string;
  title: string;
  subtitle: string;
  category: 'gas' | 'dust' | 'stars' | 'cluster' | string;
  ra: number;
  dec: number;
  x: number;
  y: number;
  radius_px: number;
  zoom_target: number;
  what_you_see: string;
  why_these_colors: string;
  fun_fact: string;
}

export interface ImageAstroGuide {
  image_id: string;
  wcs: WcsCalibration;
  mission: MissionInfo;
  bright_stars: BrightStar[];
  nebula_zones: NebulaZone[];
}

export interface AstroLookupMatch {
  source: string;
  main_id: string;
  object_type_code: string;
  object_type_label: string;
  object_type_explainer: string;
  ra: number;
  dec: number;
  separation_arcsec: number;
  magnitude_v: number | null;
  spectral_type: string | null;
  distance_ly: number | null;
  simbad_url: string | null;
}

export interface AstroLookupResponse {
  ra: number;
  dec: number;
  ra_hms: string;
  dec_dms: string;
  radius_arcsec: number;
  aladin_url: string;
  simbad_region_url: string;
  vizier_url: string;
  matches: AstroLookupMatch[];
  note: string | null;
}

export type ToolMode = 'pan' | 'identify' | 'measure' | 'pin';

export type ColorPreset = 'original' | 'negative' | 'halpha' | 'oiii' | 'grayscale';

export interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  invert: boolean;
  preset: ColorPreset;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface SkyPin {
  id: string;
  label: string;
  x: number;
  y: number;
  createdAt: string;
}

export interface ViewportTelemetry {
  cursorX: number | null;
  cursorY: number | null;
  centerX: number;
  centerY: number;
  zoom: number;
  imageZoom: number;
  fovWidthPx: number;
  fovHeightPx: number;
  rotation: number;
}

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  invert: false,
  preset: 'original',
};
