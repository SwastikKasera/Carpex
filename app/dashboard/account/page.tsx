"use client"
import React, { useState } from 'react';
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Mail, Globe, Phone, Calendar, Settings, UserPlus, Users, Loader, Image } from 'lucide-react';
import { format } from 'date-fns';

export default function Page() {
  const [inviteEmail, setInviteEmail] = useState('');
  const orgId = typeof window !== "undefined" ? localStorage.getItem("orgId") : null;

  const fetchOrganization = async () => {
    
    const { data } = await axios.get(`/api/organization`, {
      params: { orgId },
    });
    return data;
  };

  const { data, isLoading, error } = useQuery({
    queryFn: fetchOrganization,
    queryKey: ['account'],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  if (error) return (
    <div className="flex items-center justify-center min-h-screen">
      Error fetching organization details
    </div>
  );

  const {
    orgName,
    orgCode,
    orgEmail,
    orgWebsite,
    orgPhone,
    usedStorage,
    totalStorage,
    planType,
    accountType,
    planExpiresAt,
    team,
    credits
  } = data;

  const usedStorageGB = (usedStorage / 1000**3).toFixed(2);
  const totalStorageGB = (totalStorage / 1000**3).toFixed(2);
  const storagePercentage = ((usedStorage / totalStorage) * 100).toFixed(1);

  const handleInvite = (e:any) => {
    e.preventDefault();
    // Handle invitation logic here
    setInviteEmail('');
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{orgName}</h1>
            <p className="text-sm mt-1">Organization Settings</p>
          </div>
          <Badge variant="outline" className="text-sm">
            {orgCode}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column - Quick Stats */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-color-5 font-medium">Storage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-2xl font-medium">
                    <span>{storagePercentage}%</span>
                    <span className="text-sm font-normal pt-2">of {totalStorageGB}GB</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="rounded-full h-1.5 transition-all duration-500"
                      style={{ width: `${storagePercentage}%`, backgroundColor: 'currentColor' }}
                    />
                  </div>
                  <p className="text-sm">{usedStorageGB}GB used</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-color-5 font-medium">Plan Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <div className="text-2xl capitalize font-semibold">{planType}</div>
                  <div className="text-sm capitalize">{accountType}</div>
                </div>
                <Separator />
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <strong>Expires :</strong> {format(planExpiresAt, "dd MMMM yyyy")}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-color-5 font-semibold">Image Credits</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                <div className="text-xl capitalize font-semibold"> Credit: {credits}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Details */}
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium">Contact Information</CardTitle>
                  <Settings className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  <div className="flex items-center gap-4">
                    <Mail className="h-5 w-5" />
                    <div>
                      <p className="text-sm font-medium">Email Address</p>
                      <p>{orgEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Phone className="h-5 w-5" />
                    <div>
                      <p className="text-sm font-medium">Phone Number</p>
                      <p>{orgPhone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Globe className="h-5 w-5" />
                    <div>
                      <p className="text-sm font-medium">Website</p>
                      <a href={orgWebsite} className="hover:underline">{orgWebsite}</a>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium">Team Members</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">Manage your team and their roles</p>
                  </div>
                  <Users className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Invite Form */}
                  <form onSubmit={handleInvite} className="flex gap-4 items-end">
                    <div className="flex-1">
                      <label className="text-sm font-medium mb-2 block">Invite Team Member</label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          placeholder="Enter email address"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2"
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Invite
                        </button>
                      </div>
                    </div>
                  </form>

                  <Separator />

                  {/* Team List */}
                  <div className="space-y-4">
                    {team?.map((member:any, index:number) => (
                      <div key={index} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <span className="text-sm font-medium">{member.email[0].toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{member.email}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {member.role}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}