"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationService = void 0;
const common_1 = require("@nestjs/common");
let ValidationService = class ValidationService {
    validateCarListing(data) {
        const errors = [];
        if (!this.validateDescription(data.description)) {
            errors.push({
                field: 'description',
                message: 'Description must be a non-empty string with maximum 5000 characters',
                value: data.description,
            });
        }
        if (!this.validateCharacteristics(data.characteristics)) {
            errors.push({
                field: 'characteristics',
                message: 'Characteristics must contain at least brand and model fields',
                value: data.characteristics,
            });
        }
        if (!this.validatePrice(data.price)) {
            errors.push({
                field: 'price',
                message: 'Price must be a positive number',
                value: data.price,
            });
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    sanitizeInput(data) {
        if (data === null || data === undefined) {
            return data;
        }
        if (typeof data === 'string') {
            return this.sanitizeString(data);
        }
        if (Array.isArray(data)) {
            return data.map((item) => this.sanitizeInput(item));
        }
        if (typeof data === 'object') {
            const sanitized = {};
            for (const key in data) {
                if (data.hasOwnProperty(key)) {
                    const sanitizedKey = this.sanitizeString(key);
                    sanitized[sanitizedKey] = this.sanitizeInput(data[key]);
                }
            }
            return sanitized;
        }
        return data;
    }
    validateDescription(description) {
        if (typeof description !== 'string') {
            return false;
        }
        if (description.trim().length === 0) {
            return false;
        }
        if (description.length > 5000) {
            return false;
        }
        return true;
    }
    validateCharacteristics(characteristics) {
        if (typeof characteristics !== 'object' || characteristics === null) {
            return false;
        }
        if (!characteristics.brand || typeof characteristics.brand !== 'string' || characteristics.brand.trim().length === 0) {
            return false;
        }
        if (!characteristics.model || typeof characteristics.model !== 'string' || characteristics.model.trim().length === 0) {
            return false;
        }
        return true;
    }
    validatePrice(price) {
        if (typeof price !== 'number') {
            return false;
        }
        if (isNaN(price)) {
            return false;
        }
        if (!isFinite(price)) {
            return false;
        }
        if (price <= 0) {
            return false;
        }
        return true;
    }
    sanitizeString(str) {
        let sanitized = str.replace(/\0/g, '');
        const sqlPatterns = [
            /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
            /(--)/g,
            /(\/\*|\*\/)/g,
        ];
        for (const pattern of sqlPatterns) {
            sanitized = sanitized.replace(pattern, '');
        }
        sanitized = sanitized
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
        return sanitized;
    }
};
exports.ValidationService = ValidationService;
exports.ValidationService = ValidationService = __decorate([
    (0, common_1.Injectable)()
], ValidationService);
//# sourceMappingURL=validation.service.js.map