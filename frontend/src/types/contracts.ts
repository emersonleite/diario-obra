import type { components } from './api';

export type AuthUser = components['schemas']['AuthUserDto'];
export type AuthResponse = components['schemas']['AuthResponseDto'];
export type LoginPayload = components['schemas']['LoginDto'];
export type Site = components['schemas']['SiteResponseDto'];
export type PaginatedSites = components['schemas']['PaginatedSitesResponseDto'];
export type CreateSitePayload = components['schemas']['CreateSiteDto'];
export type UpdateSiteStatusPayload = components['schemas']['UpdateSiteStatusDto'];

export type WorkStage = components['schemas']['StageResponseDto'];
export type CreateStagePayload = components['schemas']['CreateStageDto'];

export type DailyLog = components['schemas']['DailyLogResponseDto'];
export type CreateDailyLogPayload = components['schemas']['CreateDailyLogDto'];

export type UserRole = AuthUser['role'];
export type SiteStatus = Site['status'];
export type WeatherCondition = DailyLog['weather'];
