import { DEFAULT_RESOURCES } from '../constants';

// --- DATA PARSING UTILITIES ---

export const parseSupabaseJson = (data: any, defaultVal: any[]) => {
    if (data === null || data === undefined) return defaultVal;
    if (Array.isArray(data)) return data;
    if (typeof data === 'object') return data;

    if (typeof data === 'string') {
        try {
            let parsed = JSON.parse(data);
            if (typeof parsed === 'string') {
                try { parsed = JSON.parse(parsed); } catch (e) { }
            }
            return typeof parsed === 'object' ? parsed : defaultVal;
        } catch (e) {
            return defaultVal;
        }
    }
    return defaultVal;
};

export const smartExtractValue = (val: any, defaultText: string, type: 'money' | 'time' | 'text' = 'text'): string => {
    if (val === null || val === undefined) return defaultText;

    // Clean string if it looks like markdown
    let cleanVal = val;
    if (typeof val === 'string') {
        cleanVal = val.replace(/```json\s?|```/g, '').trim();
        if (!cleanVal.startsWith('{') && !cleanVal.trim().startsWith('"')) {
            return cleanVal;
        }
    }

    if (typeof cleanVal === 'number') {
        if (type === 'money') return `$${cleanVal.toLocaleString()}`;
        if (type === 'time') return `${cleanVal} hours`;
        return String(cleanVal);
    }

    let obj = cleanVal;
    if (typeof cleanVal === 'string') {
        try {
            obj = JSON.parse(cleanVal);
            // Handle double stringified JSON
            if (typeof obj === 'string') {
                try { obj = JSON.parse(obj); } catch (e) { }
            }
        } catch (e) { return cleanVal; }
    }

    if (typeof obj !== 'object' || obj === null) return String(obj);

    const findKey = (target: any, keys: string[]): string | undefined => {
        if (!target || typeof target !== 'object') return undefined;
        for (const k of keys) {
            if (target[k] !== undefined && target[k] !== null) {
                const v = target[k];
                if (typeof v !== 'object') return String(v);
            }
        }
        for (const k in target) {
            if (typeof target[k] === 'object') {
                const found = findKey(target[k], keys);
                if (found) return found;
            }
        }
        return undefined;
    };

    let result: string | undefined;
    if (type === 'time') {
        result = findKey(obj, ['total_hours_wasted_weekly', 'hours_wasted', 'hours', 'time', 'total_hours']);
        if (result) {
            const num = parseFloat(result);
            if (!isNaN(num) && !result.toLowerCase().includes('h')) return `${result}h`;
            return result;
        }
    } else if (type === 'money') {
        result = findKey(obj, ['total_money_lost_monthly', 'money_lost', 'amount', 'lost', 'money', 'value']);
        if (result) return result.startsWith('$') ? result : `$${result}`;
    } else {
        result = findKey(obj, ['recommendation', 'message', 'text', 'summary', 'primary_drain', 'primary_cause']);
        if (result) return result;
    }
    const values = Object.values(obj).filter(v => typeof v !== 'object');
    if (values.length > 0) return String(values[0]);
    return defaultText;
};

export const smartExtractScore = (val: any): number => {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return val;
    let obj = val;
    if (typeof val === 'string') {
        if (val.trim().startsWith('{')) {
            try { obj = JSON.parse(val); } catch (e) {
                const num = parseInt(val.replace(/[^0-9]/g, ''), 10);
                return isNaN(num) ? 0 : num;
            }
        } else {
            const num = parseInt(val.replace(/[^0-9]/g, ''), 10);
            return isNaN(num) ? 0 : num;
        }
    }
    if (typeof obj === 'object') {
        const keys = ['efficiency_score', 'burnout_score', 'score_percentage', 'score', 'percentage', 'value', 'total'];
        const findScore = (target: any): number | undefined => {
            for (const k of keys) {
                if (target[k] !== undefined) {
                    const v = target[k];
                    const parsed = typeof v === 'number' ? v : parseInt(String(v).replace(/[^0-9]/g, ''), 10);
                    if (!isNaN(parsed)) return parsed;
                }
            }
            for (const k in target) {
                if (typeof target[k] === 'object' && target[k] !== null) {
                    const found = findScore(target[k]);
                    if (found !== undefined) return found;
                }
            }
            return undefined;
        };
        return findScore(obj) || 0;
    }
    return 0;
};
