import richText from './richText'
import siteSettings from './siteSettings'
import doctor from './doctor'
import post from './post'
import newsCategory from './newsCategory'
import feesPage from './feesPage'
import page from './page'
import photo from './photo'
import simpleText from './simpleText'
import {homeSectionTypes} from './homeSections'
import {sectionTypes} from './sections'

export const schemaTypes = [richText, siteSettings, doctor, post, newsCategory, feesPage, page, photo, simpleText, ...sectionTypes, ...homeSectionTypes]
