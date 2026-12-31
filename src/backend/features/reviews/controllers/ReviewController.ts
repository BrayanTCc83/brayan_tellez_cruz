import { catalogDetail, catalogList } from "../../../common/controllers/CatalogController";
import { findReview, listReviews } from "../services/ReviewService";

export const getReviews = catalogList(listReviews);
export const getReview = catalogDetail(findReview);
