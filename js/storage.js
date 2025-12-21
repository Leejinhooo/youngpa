/**
 * Storage API Wrapper
 * LocalStorage를 사용한 간단한 구현
 */

(function() {
    const STORAGE_PREFIX = 'festival_';
    
    window.storage = {
        async get(key, shared = false) {
            try {
                const storageKey = shared ? `${STORAGE_PREFIX}shared_${key}` : `${STORAGE_PREFIX}${key}`;
                const value = localStorage.getItem(storageKey);
                
                if (value === null) {
                    throw new Error('Key not found');
                }
                
                return {
                    key: key,
                    value: value,
                    shared: shared
                };
            } catch (error) {
                throw error;
            }
        },
        
        async set(key, value, shared = false) {
            try {
                const storageKey = shared ? `${STORAGE_PREFIX}shared_${key}` : `${STORAGE_PREFIX}${key}`;
                localStorage.setItem(storageKey, value);
                
                return {
                    key: key,
                    value: value,
                    shared: shared
                };
            } catch (error) {
                console.error('Storage set error:', error);
                return null;
            }
        },
        
        async delete(key, shared = false) {
            try {
                const storageKey = shared ? `${STORAGE_PREFIX}shared_${key}` : `${STORAGE_PREFIX}${key}`;
                localStorage.removeItem(storageKey);
                
                return {
                    key: key,
                    deleted: true,
                    shared: shared
                };
            } catch (error) {
                console.error('Storage delete error:', error);
                return null;
            }
        },
        
        async list(prefix = '', shared = false) {
            try {
                const storagePrefix = shared ? `${STORAGE_PREFIX}shared_` : STORAGE_PREFIX;
                const keys = [];
                
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith(storagePrefix + prefix)) {
                        const cleanKey = key.replace(storagePrefix, '');
                        keys.push(cleanKey);
                    }
                }
                
                return {
                    keys: keys,
                    prefix: prefix || undefined,
                    shared: shared
                };
            } catch (error) {
                console.error('Storage list error:', error);
                return null;
            }
        }
    };
    
    console.log('Storage API initialized');
})();