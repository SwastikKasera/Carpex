import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const PUBLIC_URL = ["/sitemap.xml", "/api/health", "/api/track/invitation", "/api/track/pdf-opened", "/api/track/email-seen", "/api/gmail/exchange", "/api/gmail", "/api/gmail", "/gmail/connect", "/gmail", "/api/upload", "/api/pdf", "/api/user/login","/api/user/signup", "/", "/login", "/signup", "/reset-password", "/contact", "/about", "/privacy-policy", "/terms-of-service", "/api/load-db-model", "/forgot-password", "/api/user/forgot-password", "/api/user/reset-password"]
const jwtSecret = process.env.JWT_SECRET!
export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  console.log("Middleware executed for path:", pathname)
  // console.log("Request Headers:", request.headers);

  if (PUBLIC_URL.includes(pathname)) {
    return NextResponse.next()
  }

  const chatbotRouteRegex = /^\/api\/chatbot\/[^\/]+$/
  if (chatbotRouteRegex.test(pathname)) {
    return NextResponse.next()
  }

  // Attempt to extract the token from the Authorization header
  let token = null
  const authorizationHeader = request.headers.get("Authorization")

  if (authorizationHeader && authorizationHeader.startsWith("Bearer ")) {
    token = authorizationHeader.split(" ")[1]
  }

  // If no token in headers, check cookies
  if (!token) {
    const cookieToken = request.cookies.get("token")
    if (cookieToken) {
      token = cookieToken?.value
    } else {
      console.error("Missing or invalid authorization token")
      //   return NextResponse.json({ error: "Missing or invalid authorization token" }, { status: 401 });
      return new NextResponse(
        `<!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Unauthorized Access</title>
        <style>
            /* Base Reset */
            * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            }

            body {
            font-family: 'Arial', sans-serif;
            background-color: #f9fafb; /* Light gray background */
            color: #111827; /* Darker text color */
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            }

            .unauthorized-container {
            display:flex;
            flex-direction:column;
            justify-content:center;
            align-items:center;
            text-align: center;
            width: 100%;
            height: 100%;
            background: #ffffff; /* White card */
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); /* Soft shadow */
            }

            h1 {
            font-size: 1.875rem; /* 30px */
            font-weight: 700;
            margin-bottom: 16px;
            color: #111827; /* Text color */
            }

            p {
            font-size: 0.9375rem; /* 15px */
            color: #6b7280; /* Muted gray text */
            line-height: 1.6;
            margin-bottom: 24px;
            }

            .btn {
            display: inline-block;
            padding: 10px 20px;
            font-size: 0.9375rem; /* 15px */
            font-weight: 600;
            color: #ffffff; /* White text */
            background-color: #111827; /* Black button */
            border: none;
            border-radius: 4px;
            cursor: pointer;
            text-decoration: none;
            }

            .btn:hover {
            background-color: #4b5563; /* Hover: Dark gray */
            }
        </style>
        </head>
        <body>
        <div class="unauthorized-container">
            <h1>Unauthorized Access</h1>
            <p>
            You do not have permission to access this page. Please try again later
            or contact support if you believe this is an error.
            </p>
            <a href="/login" class="btn">Go to Login</a>
        </div>
        </body>
        </html>
`,
        {
          status: 401,
          headers: {
            "Content-Type": "text/html",
          },
        }
      )
    }
  }

  // console.log("Token:", token);

  try {
    // Verify the JWT token using jose
    const { payload } = await jwtVerify(token, new TextEncoder().encode(jwtSecret))

    // Modify the request headers to include the user information from the token
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set("user", JSON.stringify(payload))

    // Proceed to next middleware or API route with modified headers

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error: any) {
    console.error("JWT verification error:", error.message)
    return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 })
  }
}

export const config = {
  matcher: ["/((?!_next|static|favicon.ico).*)"],
}
