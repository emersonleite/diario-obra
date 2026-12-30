import type { components } from './api';

export type AuthUser = components['schemas']['AuthUserDto'];
export type AuthResponse = components['schemas']['AuthResponseDto'];
export type LoginPayload = components['schemas']['LoginDto'];
export type Site = components['schemas']['SiteResponseDto'];
export type PaginatedSites = components['schemas']['PaginatedSitesResponseDto'];
export type CreateSitePayload = components['schemas']['CreateSiteDto'];
export type UpdateSiteStatusPayload = components['schemas']['UpdateSiteStatusDto'];

export type UserRole = AuthUser['role'];
export type SiteStatus = Site['status'];
