import KeyValue         from './KeyValue'

export class DnsTxt {

    private binary: boolean

    constructor(opts: KeyValue = {}) {
        this.binary = opts ? opts.binary : false
    }

    /**
     * Encode the KeyValue to buffer
     * @param data 
     * @returns 
     */
    public encode(data: KeyValue = {}) {
        return Object.entries(data)
        .map(([key, value]) => {
            let item: string = `${key}=${value}`
            return Buffer.from(item)
        })
    }

    /**
     * Decode the buffer to KeyValue
     * @param buffer 
     * @returns 
     */
    public decode(buffer: Buffer): KeyValue {
        const text = buffer.toString()
        const separator = text.indexOf('=')
        const key = separator < 0 ? text : text.slice(0, separator)
        if (!key) return {}
        return { [key]: separator < 0 ? true : text.slice(separator + 1) }
    }

    /**
     * Decode all buffer items to KeyValye
     * @param buffer 
     * @returns 
     */
    public decodeAll(buffer: Array<Buffer>) {
        const entries = new Map<string, [string, string | boolean]>()
        for (const item of buffer) {
            const [entry] = Object.entries(this.decode(item))
            if (!entry) continue
            const key = entry[0].toLowerCase()
            if (!entries.has(key)) entries.set(key, entry)
        }
        return Object.fromEntries(entries.values())
    }

}

export default DnsTxt
