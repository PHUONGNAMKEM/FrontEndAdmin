import { Result, Button } from "antd";
import { Link, useRouteError } from "react-router-dom";
import { RouteError } from "../types/error/RouteError";
import { useTranslation } from "react-i18next";

export default function ErrorPage() {
    const error = useRouteError();
    const { t } = useTranslation();
    console.error(error);

    let errorMessage = t("error.unexpected");

    if (typeof error === 'object' && error !== null) {
        const err = error as RouteError;
        errorMessage = err.statusText || err.message || errorMessage;
    }

    return (
        <Result
            status="404"
            title="Oops!"
            subTitle={errorMessage}
            extra={<Button type="primary"><Link to="/">{t("error.backHome")}</Link></Button>}
        />
    );
}
