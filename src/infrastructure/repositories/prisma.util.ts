// src/infrastructure/repositories/prisma.utils.ts

/**
 * Exécute une fonction avec retry automatique en cas d'erreur réseau
 * @param fn - Fonction asynchrone à exécuter
 * @param maxRetries - Nombre maximum de tentatives (défaut: 3)
 * @param context - Contexte pour les logs (défaut: "database operation")
 * @param baseDelay - Délai de base en ms (défaut: 1000)
 * @returns Résultat de la fonction
 */
// src/infrastructure/repositories/prisma.util.ts

export async function withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 2, // ⬇️ Réduit à 2
    context: string = "database operation",
    baseDelay: number = 2000 // ⬆️ Augmenté à 2s
): Promise<T> {
    let lastError: any;
    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error: any) {
            lastError = error;
            
            // ✅ Timeout - on retry avec attente plus longue
            if ((error?.code === 'ETIMEDOUT' || error?.message?.includes('timeout')) && i < maxRetries - 1) {
                const waitTime = baseDelay * (i + 1) * 2; // 4s, 8s
                console.warn(`⚠️ Timeout retry ${i + 1}/${maxRetries} for ${context} (wait ${waitTime}ms)`);
                await delay(waitTime);
                continue;
            }
            
            // ✅ Erreur réseau - on retry
            if (error?.code === 'EAI_AGAIN' && i < maxRetries - 1) {
                const waitTime = baseDelay * (i + 1);
                console.warn(`⚠️ Network retry ${i + 1}/${maxRetries} for ${context} (wait ${waitTime}ms)`);
                await delay(waitTime);
                continue;
            }
            
            // ❌ Autres erreurs
            throw error;
        }
    }
    throw lastError;
}

/**
 * Version avec gestion d'erreur silencieuse (retourne null en cas d'échec)
 */
export async function withRetrySilent<T>(
    fn: () => Promise<T>,
    maxRetries: number = 2,
    context: string = "database operation"
): Promise<T | null> {
    try {
        return await withRetry(fn, maxRetries, context);
    } catch (error) {
        console.error(`❌ Operation failed for ${context}:`, error);
        return null;
    }
}

/**
 * Version avec gestion d'erreur et valeur par défaut
 */
export async function withRetryDefault<T>(
    fn: () => Promise<T>,
    defaultValue: T,
    maxRetries: number = 2,
    context: string = "database operation"
): Promise<T> {
    try {
        return await withRetry(fn, maxRetries, context);
    } catch (error) {
        console.error(`❌ Operation failed for ${context}, using default value:`, error);
        return defaultValue;
    }
}