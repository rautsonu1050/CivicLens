import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/authService.js';

function getCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeMs,
  };
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
}

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerCitizen(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res
    .status(201)
    .json(new ApiResponse(201, { user, token: accessToken }, 'Citizen registered successfully'));
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res
    .status(200)
    .json(new ApiResponse(200, { user, token: accessToken }, 'Logged in successfully'));
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { user, accessToken, refreshToken } = await authService.refreshAccessToken(token);
  setAuthCookies(res, accessToken, refreshToken);
  res.status(200).json(new ApiResponse(200, { user, token: accessToken }, 'Token refreshed'));
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user?._id);
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }, 'Current user retrieved'));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const devToken = await authService.createPasswordResetToken(req.body.email);
  res.status(200).json(
    new ApiResponse(
      200,
      process.env.NODE_ENV === 'development' && devToken ? { devResetToken: devToken } : null,
      'If that email exists, a reset link has been sent.'
    )
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetUserPassword(req.body);
  res.status(200).json(new ApiResponse(200, null, 'Password updated successfully'));
});