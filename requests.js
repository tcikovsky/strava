const getAthleteActivities = async (accessToken) => {

    const headers = new Headers()
    headers.append("Authorization", `Bearer ${accessToken}`)

    const athleteActivities = await fetch("https://www.strava.com/api/v3/athlete/activities", {
        method: "GET",
        headers: headers
    })

    const activities = await athleteActivities.json()

    return activities
}

export { getAthleteActivities }