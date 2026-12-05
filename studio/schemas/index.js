import richText from './richText'
import siteSettings from './siteSettings'
import doctor from './doctor'
import faq from './faq'
import post from './post'
import feesPage from './feesPage'
import page from './page'
import photo from './photo'
import simpleText from './simpleText'
import {homeSectionTypes} from './homeSections'
import {sectionTypes} from './sections'

export const schemaTypes = [richText, siteSettings, doctor, faq, post, feesPage, page, photo, simpleText, ...sectionTypes, ...homeSectionTypes]
