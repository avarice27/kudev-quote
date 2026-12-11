import { decideReview } from '../../utils/documents'
import { readJson } from '../../utils/http'
export default defineEventHandler(async event => await decideReview(await readJson(event)))
