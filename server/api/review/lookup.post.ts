import { lookupReview } from '../../utils/documents'
import { readJson } from '../../utils/http'
export default defineEventHandler(async event => await lookupReview(await readJson(event)))
