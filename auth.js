const getAPITokens = async (sql, refresh_token) => {
    const myHeaders = new Headers();
    myHeaders.append("Cookie", "_strava4_session=qdn5sfn7r24r0dtlmlrenh7d0ibfr668");

    const formdata = new FormData();
    formdata.append("client_id", "174459");
    formdata.append("client_secret", "fa6573428c479d98f3d0b9ee72d00435a556eed0");
    formdata.append("refresh_token", refresh_token);
    formdata.append("grant_type", "refresh_token");

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: formdata,
        redirect: "follow"
    };

    let newTokensResponse
    try {
        newTokensResponse = await fetch("https://www.strava.com/oauth/token", requestOptions)
    } catch {
        throw new Error("Token promise rejected.")
    }

    const newTokens = (await newTokensResponse.json())

    await sql`DELETE FROM api_tokens;`
    await sql`INSERT INTO api_tokens (refresh_token, access_token) VALUES (${newTokens.refresh_token},  ${newTokens.access_token});`

    return newTokens.access_token
}

export { getAPITokens }